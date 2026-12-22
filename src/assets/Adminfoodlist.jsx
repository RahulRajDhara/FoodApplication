import React, { useState, useEffect } from 'react';
import './Admin.css';
import { API_BASE_URL } from "./Config.js";

export default function Adminfoodlist({ categories = [] }) {

    const [foods, setFoods] = useState([]);

    const [foodForm, setFoodForm] = useState({id: null, name: '',catId:null,category: '',description:'' ,price: '',imagePath: '', status: 'Active'});

    const [showFoodForm, setShowFoodForm] = useState(false);

    // ---- Image upload state ----
    const [selectedImageFile, setSelectedImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    // ---- Pagination state ----
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(5);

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
        setFoodForm({id: null,name: '',catId:null, category: '',description:'' , price: '', imagePath: '', status: 'Available' });
        setSelectedImageFile(null);
        setImagePreview(null);
    };

    // ---- Submit: uploads file + sends food data ----
    const handleFoodSubmit = async (e) => {
        e.preventDefault();
//------------------------------------------
console.log("foodForm.name",foodForm.name); 
console.log("foodForm.foodID",foodForm.foodID); 
console.log("foodForm.description",foodForm.description); 
console.log("foodForm.price",foodForm.price); 
        try {
            const formData = new FormData();
            // formData.append('foodName', foodForm.name);
            // formData.append('categoryName', foodForm.category);
            // formData.append('price', foodForm.price);
            // formData.append('isAvailable', foodForm.status === 'Active' ? 1 : 0);

            // if (foodForm.id) {
            //     formData.append('foodID', foodForm.id);
            // }
            if (selectedImageFile) {
               const formData = new FormData();
                       formData.append('image', selectedImageFile);
               
                       const uploadResponse = await fetch(`${API_BASE_URL}Food/UploadFoodImage`, {
                         method: 'POST',
                         body: formData,
                       });
                       const uploadResult = await uploadResponse.json();
                       console.log("uploadResponse",uploadResult)
                       if (!uploadResponse.ok) {
                         alert(uploadResult.message || 'Image upload failed');
                         return;
                       }
                       imagePath = uploadResult.data;
            }
            // If no new file chosen during edit, keep existing path
            
           const foodData = {
                            foodID: foodForm.id || 0,
                            foodName: foodForm.name,
                            categoryId: foodForm.catId,
                            categoryName: foodForm.category,
                            imagePath: imagePath,
                            description:foodForm.description,
                            isActive: catForm.status === 'Active' ? 1 : 0,
                        };
            // Change URL / method to match your backend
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

            // Re-fetch so new imagePath + foodID come from server
            await GetFoodItems(0);

            if (!foodForm.id) {
                // Jump to last page so new item is visible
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
             catId: food.categoryID,          // <-- from JSON: categoryID: 1
        category: food.categoryName,
            description:food.description ,
            price: food.price,
            imagePath: food.imagePath ?? '',
            status: (food.isAvailable === 1 || food.isAvailable === true) ? 'Available' : 'Not-Available'
        });
        // Show existing image as preview
        setImagePreview(food.imagePath ? `${API_BASE_URL}${food.imagePath}` : null);
        setSelectedImageFile(null);
        setShowFoodForm(true);
    };

    const deleteFood = async (id) => {
        if (!window.confirm("Are you sure you want to delete this food item?")) return;

        try {
            // Change to your delete endpoint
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
        <>
            <div className="admin-card" id="foodManager" style={{ gridColumn: '1 / -1' }}>

                <div className="admin-card-head">
                    <h3>Manage Menu Items</h3>

                    <button
                        className="btn btn-red btn-small"
                        onClick={() => {
                            resetForm();
                            setShowFoodForm(true);
                        }}>
                        ＋ Add Food Item
                    </button>
                </div>

                <div className="admin-table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {currentFoods.length === 0 ? (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '18px' }}>
                                        No food items found.
                                    </td>
                                </tr>
                            ) : (
                                currentFoods.map(food => (
                                    <tr key={food.foodID}>
                                        <td>{food.foodName}</td>
                                        <td>{food.categoryName}</td>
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

                {/* ---- Pagination controls ---- */}
                {foods.length > 0 && (
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: '14px',
                        flexWrap: 'wrap',
                        gap: '10px'
                    }}>
                        <div style={{ fontSize: '0.85rem', color: '#777' }}>
                            Showing {indexOfFirst + 1}–{Math.min(indexOfLast, foods.length)} of {foods.length} items
                        </div>

                        {totalPages > 1 && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                <button
                                    className="btn btn-outline btn-small"
                                    disabled={currentPage === 1}
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                >
                                    ← Prev
                                </button>

                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                    <button
                                        key={page}
                                        className={`btn btn-small ${page === currentPage ? 'btn-red' : 'btn-outline'}`}
                                        onClick={() => setCurrentPage(page)}
                                        style={{ minWidth: '36px' }}
                                    >
                                        {page}
                                    </button>
                                ))}

                                <button
                                    className="btn btn-outline btn-small"
                                    disabled={currentPage === totalPages}
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                >
                                    Next →
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Food Form */}
                {showFoodForm && (
                    <div className="admin-form-container"
                        style={{
                            borderTop: '1px solid var(--line)',
                            marginTop: '18px',
                            paddingTop: '18px'
                        }}>

                        <h3>{foodForm.id ? 'Edit Food Item' : 'Add Food Item'}</h3>

                        <form onSubmit={handleFoodSubmit}>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                                gap: '12px'
                            }}>

                                <div className="form-group">
                                    <label>Food Name *</label>
                                    <input
                                        required
                                        value={foodForm.name ?? ''}
                                        onChange={e => setFoodForm({ ...foodForm, name: e.target.value })}
                                        placeholder="e.g. Paneer Burger"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Category *</label>
                                    <select
                                        required
                                        value={foodForm.catId  ?? ''}
                                        onChange={e => {
                                             const id = Number(e.target.value);
                                             const cat = categories.find(c => c.categoryId === id);
                                            setFoodForm({ ...foodForm, 
                                                 catId: id,
                                                 category: cat?.categoryName ?? ''})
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

                                <div className="form-group">
                                    <label>Price (₹) *</label>
                                    <input
                                        type="number"
                                        required
                                        value={foodForm.price ?? ''}
                                        onChange={e => setFoodForm({ ...foodForm, price: e.target.value })}
                                        placeholder="e.g. 80"
                                    />
                                </div>

                                {/* ---- Image file upload ---- */}
                                <div className="form-group">
                                    <label>Food Image</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        style={{ padding: '8px', border: '1px dashed #ccc', background: '#f9f9f9' }}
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
                                            style={{
                                                width: '50px',
                                                height: '50px',
                                                marginTop: '10px',
                                                borderRadius: '50%',
                                                objectFit: 'cover',
                                            }}
                                        />
                                    )}
                                </div>
                                  
                                <div className="form-group">
                                    <label>Status</label>
                                    <select
                                        value={foodForm.status ?? 'Available'}
                                        onChange={e => setFoodForm({ ...foodForm, status: e.target.value })}
                                    >
                                        <option value="Available">Available</option>
                                        <option value="NotAvailable">Not-Available</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Description</label>
                                    <input
                                        required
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
        </>
    );
}