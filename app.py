from flask import  Flask, render_template, redirect, url_for, flash, request, session, current_app, jsonify
from datetime import datetime
import mysql.connector
from mysql.connector import Error 
from werkzeug.utils import secure_filename
import os
import time
from functools import wraps
from datetime import timedelta

app = Flask(__name__)
app.secret_key = 'secret123'

def get_db_connection():
    conn = mysql.connector.connect(
        host="localhost",
        user="root",
        password="",
        database="online_business_website"
    )
    return conn

app.config['UPLOAD_FOLDER_PROFILES'] = 'static/uploads'  
app.config['UPLOAD_FOLDER'] = 'static/assets/uploads/products'
app.config['ALLOWED_EXTENSIONS'] = {'png', 'jpg', 'jpeg', 'gif'}
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024 

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']

def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'id' not in session:
            flash('Please login first!', 'error')
            return redirect(url_for('user_login'))
        return f(*args, **kwargs)
    return decorated_function

@app.route('/')
def index():
    return render_template('index.html')

def get_cart_count():
    cart = session.get('cart', {})
    return sum(item['quantity'] for item in cart.values())

@app.route('/admin_login', methods=['GET', 'POST'])
def admin_login():
    if request.method == 'POST':
        
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        identifier = request.form.get('identifier')
        password = request.form.get('password')

        if not identifier or not password:
            flash("❌Please enter both username/email and password!")
            return redirect(url_for('admin_login'))

        cursor.execute("SELECT * FROM admin WHERE username=%s OR email=%s",(identifier, identifier))
        user = cursor.fetchone()

        cursor.close()
        conn.close()

        if user and user.get('password') == password:
            session['Admin_id'] = user['Admin_ID'] 
            flash("✅ Logged in Successfully!")
            return redirect(url_for('admin_dashboard'))  
        else:
            flash("❌ Invalid Login Information! Try Again.")
            return redirect(url_for('admin_login'))

    return render_template('admin_login.html')

    
@app.route('/user_login', methods=['GET', 'POST'])
def user_login():
    if request.method == 'POST':
        
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        identifier = request.form.get('identifier')
        password = request.form.get('password')

        if not identifier or not password:
            flash("❌Please enter both username/email and password!")
            return redirect(url_for('user_login'))

        cursor.execute("SELECT * FROM users WHERE username=%s OR email=%s",(identifier, identifier))
        user = cursor.fetchone()

        cursor.close()
        conn.close()

        if user and user.get('password') == password:

            session['id'] = user['id']
            session['username'] = user['username']
            flash("✅ Logged in Successfully!")
            return redirect(url_for('user_dashboard'))  
        else:
            flash("❌ Invalid Login Information! Try Again.")
            return redirect(url_for('user_login'))

    return render_template('user_login.html')


@app.route('/my_orders')
@login_required
def my_orders():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    cursor.execute("""
        SELECT 
            id,
            product_name,
            product_desc,
            product_price,
            product_image,
            quantity,
            total_price,
            status,
            order_date,
            address,
            phone
        FROM orders 
        WHERE user_id = %s 
        ORDER BY order_date DESC
    """, (session['id'],))
    
    orders = cursor.fetchall()
    
    cursor.execute("""
        SELECT 
            COUNT(*) as total_orders,
            SUM(total_price) as total_spent,
            SUM(CASE WHEN status IN ('pending', 'processing') THEN 1 ELSE 0 END) as pending_orders,
            SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered_orders
        FROM orders
        WHERE user_id = %s
    """, (session['id'],))
    
    stats = cursor.fetchone()
    
    cursor.close()
    conn.close()
    
    return render_template('my_orders.html',
                         orders=orders,
                         total_orders=stats['total_orders'] if stats else 0,
                         total_spent=stats['total_spent'] if stats and stats['total_spent'] else 0,
                         pending_orders=stats['pending_orders'] if stats else 0,
                         delivered_orders=stats['delivered_orders'] if stats else 0)
    
@app.route('/admin_reject_order<int:id>', methods=['GET', 'POST'])
def admin_reject_order(id):
    if 'Admin_id' not in session:
        flash("⚠️ Please Login as Admin!")
        return redirect(url_for('admin_login'))

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
    DELETE FROM orders WHERE id=%s 
    """, (id,))

    conn.commit()
    cursor.close()
    conn.close()

    return redirect(url_for('Admin_Manage_Orders'))

@app.route('/admin_dispatch_order/<int:id>', methods=['GET', 'POST'])
def admin_dispatch_order(id):
    if 'Admin_id' not in session:
        flash("⚠️ Please Login as Admin!")
        return redirect(url_for('admin_login'))

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
    UPDATE orders SET status='dispatched' WHERE id=%s 
    """, (id,))

    conn.commit()
    cursor.close()
    conn.close()

    return redirect(url_for('Admin_Manage_Orders'))
@app.route('/view_order/<int:id>', methods=['GET', 'POST'])
def view_order(id):
    # FIXED: Check if either user or admin is logged in
    if 'id' not in session and 'Admin_id' not in session:
        flash('⚠️ Please Login to View Order Details.')
        return redirect(url_for('user_login'))
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    # Check if admin (can view any order) or user (only their own)
    if 'Admin_id' in session:
        # Admin can view any order
        cursor.execute("SELECT * FROM orders WHERE id = %s", (id,))
    else:
        # User can only view their own orders
        cursor.execute("SELECT * FROM orders WHERE id = %s AND user_id = %s", (id, session['id']))
    
    order = cursor.fetchone()  # FIXED: Actually fetch the result
    
    cursor.close()
    conn.close()

    if not order:
        flash('Order not found or you do not have permission to view it!', 'error')
        return redirect(url_for('my_orders'))

    return render_template('view_order.html', order=order)
@app.route('/admin_deliver_order/<int:id>', methods=['GET', 'POST'])
def admin_deliver_order(id):
    if 'Admin_id' not in session:
        flash("⚠️ Please Login as Admin!")
        return redirect(url_for('admin_login'))

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
    UPDATE orders SET status='delivered' WHERE id=%s 
    """, (id,))

    conn.commit()
    cursor.close()
    conn.close()

    return redirect(url_for('Admin_Manage_Orders'))

@app.route('/admin_dashboard')
def admin_dashboard(): 
    if 'Admin_id' not in session:
        flash("⚠️ Please Login as Admin First!")
        return redirect(url_for('admin_login'))

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
    SELECT * FROM users 
    """)
    users = cursor.fetchall()
    total_users = len(users)

    cursor.execute("""
    SELECT * FROM ORDERS WHERE status!='rejected'
    """)
    ords = cursor.fetchall()
    total_orders = len(ords)


    cursor.execute("""
    SELECT * FROM ORDERS WHERE status='pending' 
    """)
    pending_orders = cursor.fetchall()

    cursor.execute("""
    SELECT * FROM ORDERS WHERE status='delivered' 
    """)
    delivered_orders = cursor.fetchall()
    
    cursor.execute("""
    SELECT * FROM ORDERS WHERE status='processing' 
    """)
    processing_orders = cursor.fetchall()
    
    cursor.execute("""
    SELECT * FROM ORDERS WHERE status='dispatched' 
    """)
    dispatched_orders = cursor.fetchall()

    cursor.execute("""
    SELECT * FROM products 
    """)
    prods = cursor.fetchall()
    total_products = len(prods)
    
    return render_template('admin_dashboard.html', 
                            users=users , 
                            pending_orders=pending_orders, 
                            processing_orders=processing_orders,
                            dispatched_orders=dispatched_orders, 
                            delivered_orders=delivered_orders, 
                            total_users=total_users, 
                            total_orders=total_orders,
                            total_products=total_products)

@app.route('/admin_manage_orders', methods=['GET', 'POST'])
def Admin_Manage_Orders():
    if 'Admin_id' not in session:
        flash("⚠️ Please Login as Admin First!")
        return redirect('admin_login')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
    SELECT * FROM orders 
    """)
    orders = cursor.fetchall()

    return render_template('manage_orders.html', orders=orders)


@app.route('/admin_approve_order/<int:id>', methods=['GET', 'POST'])
def admin_approve_order(id):
    if 'Admin_id' not in session:
        flash("❌ Please Login as Admin First!")
        return redirect(url_for('admin_login'))

    if request.method == 'POST':
        
        try:
            conn = get_db_connection()
            cursor = conn.cursor(dictionary=True)

            cursor.execute("""
            UPDATE orders SET status = 'processing' WHERE id=%s AND status = 'pending'
            """, (id, ))
            conn.commit()

            flash("✅ Order moved to processing!")
            return redirect(url_for('Admin_Manage_Orders'))
            
        except Exception as e:
            print("An Error Ocurred!", e)
            flash("⚠️ An Error Occured While Processing Request!")
            return redirect(url_for('Admin_Manage_Orders'))

    return redirect(url_for('Admin_Manage_Orders'))
    

@app.route('/user_dashboard')
def user_dashboard():
    if 'id' not in session:
        flash("⚠️ Please Login to Access this Page.")
        return redirect(url_for('user_login')) 

    username = session.get('username')
    user_id = session.get('id')
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    # Get user info
    cursor.execute("SELECT * FROM users WHERE username=%s", (username,))
    user = cursor.fetchone()
    
    # Get cart count
    cart = session.get('cart', {})
    cart_count = sum(item['quantity'] for item in cart.values())
    
    # Calculate cart total
    # Calculate cart total with proper rounding
    cart_total = 0
    for item in cart.values():
        cart_total += item['price'] * item['quantity']
    cart_total = round(cart_total, 2)  # Round to 2 decimal places
    
    # Get total orders count for this user
    cursor.execute("SELECT COUNT(*) as total_orders_count FROM orders WHERE user_id = %s", (user_id,))
    total_orders_count = cursor.fetchone()['total_orders_count']
    
    # Get total spent across all orders
    cursor.execute("SELECT SUM(total_price) as total_spent FROM orders WHERE user_id = %s", (user_id,))
    total_spent_result = cursor.fetchone()
    total_spent = total_spent_result['total_spent'] if total_spent_result['total_spent'] else 0
    
    # Get pending orders count
    cursor.execute("SELECT COUNT(*) as pending_orders FROM orders WHERE user_id = %s AND status = 'pending'", (user_id,))
    pending_orders = cursor.fetchone()['pending_orders']
    
    # Get completed orders count (delivered)
    cursor.execute("SELECT COUNT(*) as completed_orders FROM orders WHERE user_id = %s AND status = 'delivered'", (user_id,))
    completed_orders = cursor.fetchone()['completed_orders']
    
    # Get last order date and amount
    cursor.execute("""
        SELECT order_date, total_price 
        FROM orders 
        WHERE user_id = %s 
        ORDER BY order_date DESC 
        LIMIT 1
    """, (user_id,))
    last_order = cursor.fetchone()
    
    if last_order:
        last_order_date = last_order['order_date'].strftime('%Y-%m-%d') if last_order['order_date'] else None
        last_order_amount = last_order['total_price']
    else:
        last_order_date = None
        last_order_amount = None
    
    # Get recent orders for activity section
    cursor.execute("""
        SELECT id, order_date as date, status, total_price as amount 
        FROM orders 
        WHERE user_id = %s 
        ORDER BY order_date DESC 
        LIMIT 5
    """, (user_id,))
    recent_orders = cursor.fetchall()
    
    # Format dates for recent orders
    for order in recent_orders:
        if order['date']:
            order['date'] = order['date'].strftime('%Y-%m-%d')

    cursor.close()
    conn.close()

    return render_template('user_dashboard.html', 
                         user=user, 
                         cart_count=cart_count,
                         total=cart_total,
                         total_orders=total_orders_count,
                         total_orders_count=total_orders_count,  # For the new stats card
                         total_spent=total_spent,  # For the new stats card
                         pending_orders=pending_orders,
                         completed_orders=completed_orders,
                         last_order_date=last_order_date,
                         last_order_amount=last_order_amount,
                         recent_orders=recent_orders)

@app.route('/checkout/<int:product_id>', methods=['GET', 'POST'])
@login_required
def checkout(product_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT * FROM products WHERE id=%s", (product_id,))
    product = cursor.fetchone()

    if not product:
        flash('⚠️ Product Not Found!','error')
        return redirect(url_for('view_products'))
    
    cursor.execute("SELECT * FROM users WHERE id=%s", (session['id'],))
    user = cursor.fetchone()

    cursor.close()
    conn.close()
    
    cart = session.get('cart', {})
    product_id_str = str(product_id)
    
    if product_id_str in cart:
        quantity = cart[product_id_str]['quantity']  
    else:
        quantity = 1  

    return render_template('place_order.html', 
                         product=product, 
                         user=user,
                         quantity=quantity)  

@app.route('/place_order/<int:product_id>', methods=['POST'])
@login_required
def place_order(product_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    cursor.execute("SELECT * FROM products WHERE id = %s", (product_id,))
    product = cursor.fetchone()
    
    if not product:
        flash('Product not found!', 'error')
        return redirect(url_for('view_products'))
    
    cursor.execute("SELECT * FROM users WHERE id = %s", (session['id'],))
    user = cursor.fetchone()
    
    quantity = int(request.form.get('quantity', 1))
    address = request.form.get('address', user.get('address', ''))
    phone = request.form.get('phone', user.get('phone', ''))
    
    subtotal = product['price'] * quantity
    
    cursor.execute("""
        SELECT DiscountRatesc 
        FROM discountrates 
        WHERE BillingAmout <= %s 
        ORDER BY BillingAmout DESC 
        LIMIT 1
    """, (subtotal,))
    
    discount_result = cursor.fetchone()
    discount_percent = discount_result['DiscountRatesc'] if discount_result else 0

    discount_amount = (subtotal * discount_percent) / 100
    total_price = subtotal - discount_amount

    cursor.execute("""
        INSERT INTO orders (
            user_id,
            username,
            product_name,
            product_desc,
            product_price,
            product_image,
            quantity,
            total_price,
            address,
            phone
        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
    """, (
        session['id'],
        session['username'],
        product['product_name'],
        product['product_desc'],
        product['price'],
        product['product_image'],
        quantity,
        total_price,
        address,
        phone
    ))
    
    conn.commit()
    cursor.close()
    conn.close()

    if 'cart' in session:
        # If this product is in cart, remove it
        product_id_str = str(product_id)
        if product_id_str in session['cart']:
            del session['cart'][product_id_str]
            session.modified = True
    
    if discount_percent > 0:
        flash(f'✅ Order placed successfully! You saved Rs {discount_amount:.2f} ({discount_percent}% discount). Final amount: Rs {total_price:.2f}', 'success')
    else:
        flash(f'✅ Order placed successfully! Total: Rs {total_price:.2f}', 'success')
    
    return redirect(url_for('my_orders'))
    
@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Get form data
        username = request.form['username']
        email = request.form['email']
        password = request.form['password']
        address = request.form['address']
        phone = request.form['phone']

        # Get image file
        image = request.files.get('profile_image')

        # Validate required fields
        if not username or not email or not password:
            flash("⚠️ Please fill all the required fields!")
            return redirect(url_for('register'))

        # Check if username exists
        cursor.execute("SELECT * FROM users WHERE username=%s", (username,))
        if cursor.fetchone():
            flash("❌ Username Already Exists!")
            cursor.close()
            conn.close()
            return redirect(url_for('register'))

        # Check if email exists
        cursor.execute("SELECT * FROM users WHERE email=%s", (email,))
        if cursor.fetchone():
            flash("❌ Email Already Exists!")
            cursor.close()
            conn.close()
            return redirect(url_for('register'))

        # Handle image upload
        image_filename = None
        if image and image.filename and allowed_file(image.filename):
            # Generate unique filename
            ext = image.filename.rsplit('.', 1)[1].lower()
            image_filename = f"{username}_{int(time.time())}.{ext}"
            
            # Save file
            file_path = os.path.join(app.config['UPLOAD_FOLDER_PROFILES'], image_filename)
            image.save(file_path)
            print(f"Image saved to: {file_path}")  # Debug print

        # Insert into database
        cursor.execute("""
            INSERT INTO users (username, email, password, address, phone, profile_image)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (username, email, password, address, phone, image_filename))

        conn.commit()
        cursor.close()
        conn.close()

        flash("✅ Registration Successful!")
        return redirect(url_for('user_login'))

    return render_template('register.html')

@app.route('/update_profile', methods=['GET', 'POST'])
@login_required
def update_profile():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    # Get current user info
    cursor.execute("SELECT * FROM users WHERE id = %s", (session['id'],))
    user = cursor.fetchone()
    
    if request.method == 'POST':
        form_type = request.form.get('form_type')
        
        if form_type == 'profile':
            # Update profile information
            username = request.form.get('username')
            email = request.form.get('email')
            address = request.form.get('address')
            phone = request.form.get('phone')
            
            # Check if username already exists (excluding current user)
            cursor.execute("SELECT id FROM users WHERE username = %s AND id != %s", 
                         (username, session['id']))
            if cursor.fetchone():
                flash('Username already exists! Please choose another one.', 'error')
                cursor.close()
                conn.close()
                return redirect(url_for('update_profile'))
            
            # Check if email already exists (excluding current user)
            cursor.execute("SELECT id FROM users WHERE email = %s AND id != %s", 
                         (email, session['id']))
            if cursor.fetchone():
                flash('Email already exists! Please use another email.', 'error')
                cursor.close()
                conn.close()
                return redirect(url_for('update_profile'))
            
            # Handle profile image upload
            profile_image = user['profile_image']  # Keep old image by default
            image_file = request.files.get('profile_image')
            
            if image_file and image_file.filename and allowed_file(image_file.filename):
                # Generate unique filename
                ext = image_file.filename.rsplit('.', 1)[1].lower()
                image_filename = f"{username}_{int(time.time())}.{ext}"
                
                # Delete old image if exists and not default
                if user['profile_image'] and user['profile_image'] != 'default-avatar.png':
                    old_image_path = os.path.join(app.config['UPLOAD_FOLDER_PROFILES'], user['profile_image'])
                    if os.path.exists(old_image_path):
                        os.remove(old_image_path)
                        print(f"Deleted old image: {old_image_path}")
                
                # Save new image
                file_path = os.path.join(app.config['UPLOAD_FOLDER_PROFILES'], image_filename)
                image_file.save(file_path)
                print(f"Saved new image to: {file_path}")
                profile_image = image_filename
            
            # Update user in database
            cursor.execute("""
                UPDATE users 
                SET username = %s, email = %s, address = %s, phone = %s, profile_image = %s 
                WHERE id = %s
            """, (username, email, address, phone, profile_image, session['id']))
            
            conn.commit()
            flash('Profile updated successfully!', 'success')
            
            # Update session username if changed
            if username != session.get('username'):
                session['username'] = username
        
        elif form_type == 'security':
            # Update password
            current_password = request.form.get('current_password')
            new_password = request.form.get('new_password')
            confirm_password = request.form.get('confirm_password')
            
            # Verify current password matches
            if user['password'] != current_password:
                flash('Current password is incorrect!', 'error')
                cursor.close()
                conn.close()
                return redirect(url_for('update_profile'))
            
            # Verify new passwords match
            if new_password != confirm_password:
                flash('New passwords do not match!', 'error')
                cursor.close()
                conn.close()
                return redirect(url_for('update_profile'))
            
            # Update password
            cursor.execute("""
                UPDATE users 
                SET password = %s 
                WHERE id = %s
            """, (new_password, session['id']))
            
            conn.commit()
            flash('Password updated successfully!', 'success')
        
        cursor.close()
        conn.close()
        return redirect(url_for('update_profile'))
    
    cursor.close()
    conn.close()
    return render_template('manage_profile.html', user=user)


@app.route('/update-cart-quantity', methods=['POST'])
@login_required
def update_cart_quantity():
    data = request.get_json()
    product_id = str(data.get('product_id'))
    quantity = int(data.get('quantity', 1))
    
    cart = session.get('cart', {})
    
    if product_id in cart:
        cart[product_id]['quantity'] = quantity
        session['cart'] = cart
        session.modified = True
        
        # Recalculate total
        total = sum(item['price'] * item['quantity'] for item in cart.values())
        
        return jsonify({
            'success': True,
            'message': f'Quantity updated to {quantity}',
            'total': total
        })
    
    return jsonify({
        'success': False,
        'message': 'Product not found in cart'
    }), 404

@app.route('/cart', methods=['GET', 'POST'])
def cart():

    cart = session.get('cart', {})
    cart_count = get_cart_count()

    total = 0
    for item in cart.values():
        total += item['price'] * item['quantity']

    total = sum(item['price'] * item['quantity'] for item in cart.values())
    return render_template('cart.html', cart=cart, total=total, cart_count=cart_count)

@app.route('/add_to_cart/<int:product_id>', methods=['GET', 'POST'])
def add_to_cart(product_id):
    if 'cart' not in session:
        session['cart'] = {}
    cart = session['cart']

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
    SELECT id, product_name, price, product_image 
    FROM products 
    WHERE id=%s
    """, (product_id,))

    product = cursor.fetchone()
    cursor.close()
    conn.close()

    if not product:
        flash("❌ Product Not Found!")
        return redirect(url_for('view_products'))

    pid = str(product['id'])

    if pid in cart:
        cart[pid]['quantity'] += 1
    else:
        cart[pid] = {
            'name': product['product_name'],
            'price': float(product['price']),
            'image': product['product_image'],
            'quantity': 1
        }

    session['cart'] = cart
    flash("✅ Item Added to Cart!")
    return redirect(url_for('view_products'))

@app.route('/remove-from-cart/<int:product_id>', methods=['POST'])
def remove_from_cart(product_id):

    cart = session.get('cart', {})

    product_id = str(product_id)   

    if product_id in cart:
        del cart[product_id]
        session['cart'] = cart
        session.modified = True
        flash('Item removed from cart', 'success')

    return redirect(url_for('cart'))

@app.route('/admin_add_products', methods=['GET', 'POST'])
def admin_add_product():
    if 'Admin_id' not in session:
        flash("❌ Please Login as Admin.")
        return redirect(url_for('admin_login'))
    
    if request.method == 'POST':
        # Get all form data including product_code
        pcode = request.form['product_code'].strip()
        pname = request.form['product_name']
        pdesc = request.form['product_desc']
        price = request.form['price']
        ptype = request.form['type']
        squantity = request.form.get('s_quantity', 0)
        
        # Validate product_code is not empty
        if not pcode:
            flash("❌ Product Code is required!")
            return redirect(url_for('admin_add_product'))
        
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Check if product_code already exists
        cursor.execute("SELECT id FROM products WHERE product_code = %s", (pcode,))
        if cursor.fetchone():
            flash(f"❌ Product Code '{pcode}' already exists! Use a different code.")
            cursor.close()
            conn.close()
            return redirect(url_for('admin_add_product'))
        
        # Handle image upload
        product_image = None
        if 'product_image' in request.files:
            file = request.files['product_image']
            if file and file.filename != '' and allowed_file(file.filename):
                filename = secure_filename(file.filename)
                unique_filename = f"{datetime.now().strftime('%Y%m%d%H%M%S')}_{filename}"
                
                os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
                file_path = os.path.join(app.config['UPLOAD_FOLDER'], unique_filename)
                file.save(file_path)
                product_image = unique_filename
        
        # Insert with product_code
        try:
            if product_image:
                cursor.execute("""
                    INSERT INTO products (product_code, product_name, product_desc, price, type, s_quantity, product_image) 
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                """, (pcode, pname, pdesc, price, ptype, squantity, product_image))
            else:
                cursor.execute("""
                    INSERT INTO products (product_code, product_name, product_desc, price, type, s_quantity) 
                    VALUES (%s, %s, %s, %s, %s, %s)
                """, (pcode, pname, pdesc, price, ptype, squantity))
            
            conn.commit()
            flash("✅ Product Added Successfully!")
            return redirect(url_for('admin_dashboard'))
            
        except mysql.connector.Error as err:
            if err.errno == 1062:  # Duplicate entry error
                flash(f"❌ Product Code '{pcode}' already exists in database!")
            else:
                flash(f"⚠️ Database Error: {str(err)}")
            return redirect(url_for('admin_add_product'))
            
        finally:
            cursor.close()
            conn.close()

    return render_template('add_product.html')

@app.route('/View_Products', methods=['GET', 'POST'])
def view_products():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
    SELECT * FROM products """)
    products = cursor.fetchall()

    cursor.close()
    conn.close()

    cart = session.get('cart', {})
    cart_count = sum(item['quantity'] for item in cart.values())

    return render_template(
        'products.html',
        products=products,
        cart_count=cart_count
    )


@app.route('/Admin_View_Products', methods=['GET', 'POST'])
def admin_view_products():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
    SELECT * FROM products 
    """)
    products = cursor.fetchall()

    cursor.close()
    conn.close()

    cart = session.get('cart', {})
    cart_count = sum(item['quantity'] for item in cart.values())

    return render_template(
        'products.html',
        products=products
    )
4
@app.route('/cancel_order/<int:id>', methods=['POST'])
def cancel_order(id):
 
    if 'id' not in session:
        flash("⚠️ Please Login to Access this Page!")
        return redirect(url_for('user_login'))

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    
    cursor.execute("""
        SELECT * FROM orders 
        WHERE id = %s AND user_id = %s 
        AND status IN ('pending', 'processing')
    """, (id, session['id']))
    
    order = cursor.fetchone()
    
    if not order:
        flash('Order cannot be cancelled or you do not have permission!', 'error')
        return redirect(url_for('my_orders'))
    
    cursor.execute("UPDATE orders SET status='cancelled' WHERE id = %s", (id,))
    
    conn.commit()
    cursor.close()
    conn.close()
    
    flash('Order has been cancelled!', 'success')
    return redirect(url_for('my_orders'))

@app.route('/admin_view_users', methods=['GET', 'POST'])
def admin_view_users():
    if 'Admin_id' not in session:
        flash("⚠️ Please Login as Admin!")
        return redirect(url_for('admin_login'))

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
    SELECT * FROM users 
    """)
    users = cursor.fetchall()

    conn.commit()
    cursor.close()
    conn.close()

    return render_template('manage_users.html', users=users)

@app.route('/admin_delete_users/<int:id>', methods=['GET', 'POST'])
def admin_delete_users(id):
    if 'Admin_id' not in session:
        flash("⚠️ Please Login as Admin!")
        return redirect(url_for('admin_login'))

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("""
        DELETE FROM users WHERE id=%s
        """, (id,))

        conn.commit()

        cursor.close()
        conn.close()

        flash("✅ User Deleted SuccessFully!")
        return redirect(url_for('admin_view_users'))
    
    except Exception as e:
        print("Error Deleting User:", e)
        flash("⚠️ An error occurred while deleting the user!")
        return redirect(url_for('admin_view_users'))


@app.route('/search_orders', methods=['GET'])
def search_orders():
    if 'id' not in session:
        flash('Please login first', 'error')
        return redirect(url_for('user_login'))
    
    search_query = request.args.get('q', '').strip()
    
    if not search_query:
        flash('Please enter a search term', 'warning')
        return redirect(url_for('my_orders'))
    
    user_id = session['id']
    
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # SIMPLER: Just search in orders table (where you store all the data)
        cursor.execute('''
            SELECT 
                id,
                product_name,
                product_desc,
                product_price,
                product_image,
                quantity,
                total_price,
                status,
                order_date,
                address,
                phone
            FROM orders 
            WHERE user_id = %s AND 
                  (id LIKE %s OR 
                   product_name LIKE %s OR 
                   status LIKE %s OR 
                   address LIKE %s OR
                   phone LIKE %s)
            ORDER BY order_date DESC
        ''', (
            user_id,
            f'%{search_query}%',
            f'%{search_query}%',
            f'%{search_query}%',
            f'%{search_query}%',
            f'%{search_query}%'
        ))
        
        orders = cursor.fetchall()
        conn.close()
        
        # Get stats
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("""
            SELECT 
                COUNT(*) as total_orders,
                SUM(total_price) as total_spent,
                SUM(CASE WHEN status IN ('pending', 'processing') THEN 1 ELSE 0 END) as pending_orders,
                SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered_orders
            FROM orders
            WHERE user_id = %s
        """, (user_id,))
        stats = cursor.fetchone()
        conn.close()
        
        return render_template('my_orders.html', 
                             orders=orders, 
                             search_query=search_query,
                             search_results=True,
                             total_orders=stats['total_orders'] if stats else 0,
                             total_spent=stats['total_spent'] if stats and stats['total_spent'] else 0,
                             pending_orders=stats['pending_orders'] if stats else 0,
                             delivered_orders=stats['delivered_orders'] if stats else 0)
        
    except Exception as e:
        flash(f'Error searching orders: {str(e)}', 'error')
        return redirect(url_for('my_orders'))


@app.route('/admin/search_orders', methods=['GET'])
def admin_search_orders():
    if 'Admin_id' not in session:
        flash('Admin access required', 'error')
        return redirect(url_for('admin_login'))
    
    search_query = request.args.get('q', '').strip()
    
    if not search_query:
        flash('Please enter a search term', 'warning')
        return redirect(url_for('Admin_Manage_Orders'))
    
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # SIMPLER: Search in orders table only
        cursor.execute('''
            SELECT 
                id,
                product_name,
                product_desc,
                product_price,
                product_image,
                quantity,
                total_price,
                status,
                order_date,
                address,
                phone,
                username,
                user_id
            FROM orders 
            WHERE id LIKE %s OR 
                  product_name LIKE %s OR 
                  status LIKE %s OR 
                  username LIKE %s OR 
                  address LIKE %s OR
                  phone LIKE %s
            ORDER BY order_date DESC
        ''', (
            f'%{search_query}%',
            f'%{search_query}%',
            f'%{search_query}%',
            f'%{search_query}%',
            f'%{search_query}%',
            f'%{search_query}%'
        ))
        
        orders = cursor.fetchall()
        conn.close()
        
        return render_template('manage_orders.html', 
                             orders=orders, 
                             search_query=search_query,
                             search_results=True)
        
    except Exception as e:
        flash(f'Error searching orders: {str(e)}', 'error')
        return redirect(url_for('Admin_Manage_Orders'))


@app.route('/admin_logout', methods=['GET', 'POST'])
def admin_logout():
    
        session.clear()
        flash('✅ Logged Out Succesfully!')
        return redirect(url_for('admin_login'))

@app.route('/user_logout', methods=['GET', 'POST'])
def user_logout():
    
        session.clear()
        flash('✅ Logged Out Succesfully!')
        return redirect(url_for('user_login'))

if __name__ == '__main__':
    app.run(debug=True)