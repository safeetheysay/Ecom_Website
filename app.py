from flask import  Flask, render_template, redirect, url_for, flash, request, session
from datetime import datetime
import os
import mysql.connector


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
            flash("✅ Logged in Successfully!")
            return redirect(url_for('admin_dashboard'))  
        else:
            flash("❌ Invalid Login Information! Try Again.")
            return redirect(url_for('admin_login'))

    # GET request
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

@app.route('/admin_dashboard')
def admin_dashboard(): 
    return render_template('admin_dashboard.html')

@app.route('/user_dashboard')
def user_dashboard():

    if 'id' not in session:
        flash("⚠️ Please Login to Access this Page.")
        return redirect(url_for('user_login')) 

    username = session.get('username')
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
    SELECT * FROM users WHERE username=%s 
    """, (username,))
    user = cursor.fetchone()
    
    cart = session.get('cart', {})
    cart_count = sum(item['quantity'] for item in cart.values())

    return render_template('user_dashboard.html', user=user, cart_count=cart_count)


@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        username = request.form['username']
        email = request.form['email'] 
        password = request.form['password']
        address = request.form['address']
        phone = request.form['phone']

        if not username or not email or not password:
            flash("Please fill all the required Fields!")
            return redirect(url_for('register'))

        cursor.execute("SELECT * FROM users WHERE username=%s",(username,))
        if cursor.fetchone():
            flash("❌ Username Already Exists!")
            cursor.close()
            conn.close()
            return redirect(url_for('register'))

        cursor.execute("SELECT * FROM users WHERE email=%s",(email,))
        if cursor.fetchone():
            flash("❌ Email Already Exists!")
            cursor.close()
            conn.close()
            return redirect(url_for('register'))

        cursor.execute("""INSERT INTO users (username,email,password,address,phone) VALUES (%s,%s,%s,%s,%s)""",(username,email,password,address,phone))
        conn.commit()
        cursor.close()
        conn.close()

    return render_template('register.html')

@app.route('/cart', methods=['GET', 'POST'])
def cart():
    cart = session.get('cart', {})
    cart_count = get_cart_count()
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
    SELECT id, product_name, price, product_img_name 
    FROM products 
    WHERE id=%s
    """, (product_id,))

    product = cursor.fetchone()
    cursor.close()
    conn.close()

    if not product:
        flash("❌ Product Not Found!")
        return redirect(url_for('user_dashboard'))

    pid = str(product['id'])

    if pid in cart:
        cart[pid]['quantity'] += 1
    else:
        cart[pid] = {
            'name': product['product_name'],
            'price': float(product['price']),
            'image': product['product_img_name'],
            'quantity': 1
        }

    session['cart'] = cart
    flash("✅ Item Added to Cart!")
    return redirect(url_for('user_dashboard'))

@app.route('/remove-from-cart/<int:product_id>', methods=['POST'])
def remove_from_cart(product_id):

    cart = session.get('cart', {})

    product_id = str(product_id)   # ← THIS is the fix

    if product_id in cart:
        del cart[product_id]
        session['cart'] = cart
        session.modified = True
        flash('Item removed from cart', 'success')

    return redirect(url_for('cart'))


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

@app.route('/admin_logout', methods=['GET', 'POST'])
def admin_logout():
    
        flash('✅ Logged Out Succesfully!')
        return redirect(url_for('admin_login'))
        session.clear()

@app.route('/user_logout', methods=['GET', 'POST'])
def user_logout():
    
        flash('✅ Logged Out Succesfully!')
        return redirect(url_for('user_login'))
        session.clear()

if __name__ == '__main__':
    app.run(debug=True)