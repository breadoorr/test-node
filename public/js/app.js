// DOM Elements
const navLinks = document.querySelectorAll('nav a');
const sections = document.querySelectorAll('.section');
const registerForm = document.getElementById('register-form');
const loginForm = document.getElementById('login-form');
const profileData = document.getElementById('profile-data');
const usersList = document.getElementById('users-list');
const statusToggle = document.getElementById('status-toggle');
const updateStatusBtn = document.getElementById('update-status-btn');
const notification = document.getElementById('notification');

// API Base URL
const API_URL = '/api/users';

// Current user data
let currentUser = null;
let authToken = localStorage.getItem('authToken');

// Check if user is logged in
function checkAuth() {
    const navProfile = document.getElementById('nav-profile');
    const navAdmin = document.getElementById('nav-admin');
    const navLogout = document.getElementById('nav-logout');
    const navLogin = document.getElementById('nav-login');
    const navRegister = document.getElementById('nav-register');

    if (authToken) {
        // User is logged in
        navProfile.classList.remove('hidden');
        navLogout.classList.remove('hidden');
        navLogin.classList.add('hidden');
        navRegister.classList.add('hidden');

        // Check if user is admin
        const userData = JSON.parse(localStorage.getItem('userData'));
        if (userData && userData.role === 'admin') {
            navAdmin.classList.remove('hidden');
        } else {
            navAdmin.classList.add('hidden');
        }

        // Load user data
        fetchUserData();
    } else {
        // User is not logged in
        navProfile.classList.add('hidden');
        navAdmin.classList.add('hidden');
        navLogout.classList.add('hidden');
        navLogin.classList.remove('hidden');
        navRegister.classList.remove('hidden');
    }
}

// Navigation
navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Handle logout
        if (this.id === 'nav-logout') {
            logout();
            return;
        }
        
        // Check if user is authenticated for protected sections
        if ((this.id === 'nav-profile' || this.id === 'nav-admin') && !authToken) {
            showNotification('Please login first', 'error');
            return;
        }
        
        // Remove active class from all links and sections
        navLinks.forEach(link => link.classList.remove('active'));
        sections.forEach(section => section.classList.remove('active'));
        
        // Add active class to clicked link
        this.classList.add('active');
        
        // Show corresponding section
        const sectionId = this.id.replace('nav-', '') + '-section';
        document.getElementById(sectionId).classList.add('active');
        
        // Load data for specific sections
        if (this.id === 'nav-profile' && authToken) {
            fetchUserData();
        } else if (this.id === 'nav-admin' && authToken) {
            fetchAllUsers();
        }
    });
});

// Register Form Submission
registerForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = {
        fullName: document.getElementById('register-fullName').value,
        dateOfBirth: document.getElementById('register-dateOfBirth').value,
        email: document.getElementById('register-email').value,
        password: document.getElementById('register-password').value
    };
    
    try {
        const response = await fetch(API_URL + '/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Save token and user data
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('userData', JSON.stringify(data.user));
            authToken = data.token;
            currentUser = data.user;
            
            // Show success message
            showNotification('Registration successful!', 'success');
            
            // Reset form
            registerForm.reset();
            
            // Update UI
            checkAuth();
            
            // Navigate to profile
            document.getElementById('nav-profile').click();
        } else {
            showNotification(data.message || 'Registration failed', 'error');
        }
    } catch (error) {
        showNotification('An error occurred. Please try again.', 'error');
        console.error('Registration error:', error);
    }
});

// Login Form Submission
loginForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = {
        email: document.getElementById('login-email').value,
        password: document.getElementById('login-password').value
    };
    
    try {
        const response = await fetch(API_URL + '/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Save token and user data
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('userData', JSON.stringify(data.user));
            authToken = data.token;
            currentUser = data.user;
            
            // Show success message
            showNotification('Login successful!', 'success');
            
            // Reset form
            loginForm.reset();
            
            // Update UI
            checkAuth();
            
            // Navigate to profile
            document.getElementById('nav-profile').click();
        } else {
            showNotification(data.message || 'Login failed', 'error');
        }
    } catch (error) {
        showNotification('An error occurred. Please try again.', 'error');
        console.error('Login error:', error);
    }
});

// Fetch User Data
async function fetchUserData() {
    if (!authToken) return;
    
    try {
        const userData = JSON.parse(localStorage.getItem('userData'));
        const userId = userData.id;
        
        const response = await fetch(`${API_URL}/${userId}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentUser = data;
            
            // Update profile data
            profileData.innerHTML = `
                <div class="user-card">
                    <h3>${data.fullName}</h3>
                    <p><strong>Email:</strong> ${data.email}</p>
                    <p><strong>Date of Birth:</strong> ${new Date(data.dateOfBirth).toLocaleDateString()}</p>
                    <p><strong>Role:</strong> ${data.role}</p>
                    <p><strong>Status:</strong> <span class="status ${data.status}">${data.status}</span></p>
                </div>
            `;
            
            // Update status toggle
            statusToggle.value = data.status;
        } else {
            if (response.status === 401) {
                // Token expired or invalid
                logout();
            }
            showNotification(data.message || 'Failed to load user data', 'error');
        }
    } catch (error) {
        showNotification('An error occurred. Please try again.', 'error');
        console.error('Fetch user data error:', error);
    }
}

// Fetch All Users (Admin only)
async function fetchAllUsers() {
    if (!authToken) return;
    
    try {
        const response = await fetch(API_URL, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Display users
            if (data.length === 0) {
                usersList.innerHTML = '<p>No users found.</p>';
            } else {
                let usersHTML = '';
                
                data.forEach(user => {
                    usersHTML += `
                        <div class="user-card">
                            <h3>${user.fullName}</h3>
                            <p><strong>Email:</strong> ${user.email}</p>
                            <p><strong>Date of Birth:</strong> ${new Date(user.dateOfBirth).toLocaleDateString()}</p>
                            <p><strong>Role:</strong> ${user.role}</p>
                            <p><strong>Status:</strong> <span class="status ${user.status}">${user.status}</span></p>
                            <div class="actions">
                                <select class="status-select" data-user-id="${user._id}">
                                    <option value="active" ${user.status === 'active' ? 'selected' : ''}>Active</option>
                                    <option value="inactive" ${user.status === 'inactive' ? 'selected' : ''}>Inactive</option>
                                </select>
                                <button class="update-user-btn" data-user-id="${user._id}">Update Status</button>
                            </div>
                        </div>
                    `;
                });
                
                usersList.innerHTML = usersHTML;
                
                // Add event listeners to update buttons
                document.querySelectorAll('.update-user-btn').forEach(btn => {
                    btn.addEventListener('click', function() {
                        const userId = this.getAttribute('data-user-id');
                        const statusSelect = document.querySelector(`.status-select[data-user-id="${userId}"]`);
                        updateUserStatus(userId, statusSelect.value);
                    });
                });
            }
        } else {
            if (response.status === 401 || response.status === 403) {
                showNotification('You are not authorized to view this page', 'error');
                document.getElementById('nav-home').click();
            } else {
                showNotification(data.message || 'Failed to load users', 'error');
            }
        }
    } catch (error) {
        showNotification('An error occurred. Please try again.', 'error');
        console.error('Fetch all users error:', error);
    }
}

// Update User Status
updateStatusBtn.addEventListener('click', function() {
    if (!currentUser) return;
    
    const userData = JSON.parse(localStorage.getItem('userData'));
    const userId = userData.id;
    const status = statusToggle.value;
    
    updateUserStatus(userId, status);
});

async function updateUserStatus(userId, status) {
    if (!authToken) return;
    
    try {
        const response = await fetch(`${API_URL}/${userId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ status })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification(`User status updated to ${status}`, 'success');
            
            // Update local data if it's the current user
            const userData = JSON.parse(localStorage.getItem('userData'));
            if (userData && userData.id === userId) {
                userData.status = status;
                localStorage.setItem('userData', JSON.stringify(userData));
                
                // Refresh profile data
                fetchUserData();
            }
            
            // Refresh admin dashboard if visible
            if (document.getElementById('admin-section').classList.contains('active')) {
                fetchAllUsers();
            }
        } else {
            showNotification(data.message || 'Failed to update status', 'error');
        }
    } catch (error) {
        showNotification('An error occurred. Please try again.', 'error');
        console.error('Update status error:', error);
    }
}

// Logout
function logout() {
    // Clear local storage
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    authToken = null;
    currentUser = null;
    
    // Show success message
    showNotification('Logged out successfully', 'success');
    
    // Update UI
    checkAuth();
    
    // Navigate to home
    document.getElementById('nav-home').click();
}

// Show notification
function showNotification(message, type) {
    notification.textContent = message;
    notification.className = 'notification';
    notification.classList.add(type);
    notification.style.display = 'block';
    
    // Hide notification after 3 seconds
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
});