
import os, sqlite3, secrets, hashlib, hmac, smtplib
from email.message import EmailMessage
from dotenv import load_dotenv
from datetime import datetime, timedelta, timezone
from typing import Optional
from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field

load_dotenv()
DB=os.getenv("FRESHMART_DB","freshmart.db")
ADMIN_INVITE_KEY=os.getenv("ADMIN_INVITE_KEY","FreshMartAdmin2026")
SMTP_EMAIL=os.getenv("SMTP_EMAIL", "")
SMTP_APP_PASSWORD=os.getenv("SMTP_APP_PASSWORD", "")
OTP_SECRET=os.getenv("OTP_SECRET", "")
app=FastAPI(title="FreshMart API",version="1.0.0")
app.add_middleware(CORSMiddleware,allow_origins=["http://localhost:5173","http://127.0.0.1:5173","http://localhost:5174","http://127.0.0.1:5174"],allow_credentials=True,allow_methods=["*"],allow_headers=["*"])
def conn():
    c=sqlite3.connect(DB);c.row_factory=sqlite3.Row;return c
def init():
    with conn() as c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,email TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,role TEXT NOT NULL CHECK(role IN ('admin','user')),created_at TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id INTEGER NOT NULL,expires_at TEXT NOT NULL,FOREIGN KEY(user_id) REFERENCES users(id));
        CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,category TEXT NOT NULL,price REAL NOT NULL,unit TEXT NOT NULL,emoji TEXT DEFAULT '🛒',stock INTEGER NOT NULL,description TEXT DEFAULT '',image_url TEXT DEFAULT '',created_at TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,total REAL NOT NULL,status TEXT DEFAULT 'Placed',created_at TEXT NOT NULL,FOREIGN KEY(user_id) REFERENCES users(id));
        CREATE TABLE IF NOT EXISTS order_items(id INTEGER PRIMARY KEY AUTOINCREMENT,order_id INTEGER NOT NULL,product_id INTEGER NOT NULL,product_name TEXT NOT NULL,price REAL NOT NULL,quantity INTEGER NOT NULL,FOREIGN KEY(order_id) REFERENCES orders(id));
        CREATE TABLE IF NOT EXISTS password_otps(id INTEGER PRIMARY KEY AUTOINCREMENT,email TEXT NOT NULL,role TEXT NOT NULL,otp_hash TEXT NOT NULL,expires_at TEXT NOT NULL,attempts INTEGER NOT NULL DEFAULT 0,reset_token_hash TEXT,reset_expires_at TEXT,created_at TEXT NOT NULL);
        """)
        # Backward-compatible migration for existing FreshMart databases.
        product_columns={row[1] for row in c.execute("PRAGMA table_info(products)").fetchall()}
        if "image_url" not in product_columns:
            c.execute("ALTER TABLE products ADD COLUMN image_url TEXT DEFAULT ''")
        if c.execute("SELECT COUNT(*) n FROM products").fetchone()["n"]==0:
            seed=[("Fresh Apples","Fruits",120,"1 kg","🍎",30,"Crisp and naturally sweet apples."),("Farm Milk","Dairy",60,"1 litre","🥛",24,"Fresh dairy milk."),("Brown Bread","Bakery",45,"1 pack","🍞",18,"Soft whole-wheat bread."),("Tomatoes","Vegetables",40,"1 kg","🍅",40,"Farm-fresh tomatoes."),("Bananas","Fruits",55,"1 dozen","🍌",28,"Naturally ripened bananas."),("Cheese","Dairy",95,"200 g","🧀",15,"Creamy cheese slices."),("Rice","Staples",75,"1 kg","🍚",50,"Everyday quality rice."),("Orange Juice","Beverages",85,"1 bottle","🧃",20,"Refreshing orange juice.")]
            c.executemany("INSERT INTO products(name,category,price,unit,emoji,stock,description,created_at) VALUES(?,?,?,?,?,?,?,?)",[(a,b,d,e,f,g,h,now()) for a,b,d,e,f,g,h in seed])
        # Ready-to-use learning/demo accounts. Change these credentials before deployment.
        if not c.execute("SELECT 1 FROM users WHERE email=?",("user@freshmart.demo",)).fetchone():
            c.execute("INSERT INTO users(name,email,password_hash,role,created_at) VALUES(?,?,?,?,?)",
                      ("FreshMart User","user@freshmart.demo",hashpw("User@12345"),"user",now()))
        if not c.execute("SELECT 1 FROM users WHERE email=?",("admin@freshmart.demo",)).fetchone():
            c.execute("INSERT INTO users(name,email,password_hash,role,created_at) VALUES(?,?,?,?,?)",
                      ("FreshMart Admin","admin@freshmart.demo",hashpw("Admin@12345"),"admin",now()))
def now():return datetime.now(timezone.utc).isoformat()
def hashpw(p,salt=None):
    salt=salt or secrets.token_hex(16);return salt+":"+hashlib.pbkdf2_hmac("sha256",p.encode(),salt.encode(),180000).hex()
def verify(p,h):
    try:s,d=h.split(":");return secrets.compare_digest(hashpw(p,s),h)
    except:return False
class Register(BaseModel):
    name:str=Field(min_length=2,max_length=80)
    email:EmailStr
    password:str=Field(min_length=8,max_length=128)
    role:str="user"
    admin_key:Optional[str]=None
class Login(BaseModel):
    email:EmailStr
    password:str
    role:str
class ForgotPasswordRequest(BaseModel):
    email:EmailStr
    role:str
class VerifyOTPRequest(BaseModel):
    email:EmailStr
    role:str
    otp:str=Field(min_length=6,max_length=6,pattern=r"^\d{6}$")
class CompletePasswordReset(BaseModel):
    email:EmailStr
    role:str
    reset_token:str
    new_password:str=Field(min_length=8,max_length=128)
class Product(BaseModel):
    name:str=Field(min_length=2,max_length=120);category:str;price:float=Field(gt=0);unit:str;emoji:str="🛒";stock:int=Field(ge=0);description:str="";image_url:str=""
class OrderItem(BaseModel):
    product_id:int;quantity:int=Field(gt=0,le=100)
class OrderCreate(BaseModel):
    items:list[OrderItem]
def current_user(authorization:Optional[str]=Header(default=None)):
    if not authorization or not authorization.startswith("Bearer "):raise HTTPException(401,"Login required")
    token=authorization[7:]
    with conn() as c:
        row=c.execute("SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires_at>?",(token,now())).fetchone()
    if not row:raise HTTPException(401,"Session expired. Please login again.")
    return dict(row)
def admin(u=Depends(current_user)):
    if u["role"]!="admin":raise HTTPException(403,"Admin access required")
    return u
def public_user(u):return {"id":u["id"],"name":u["name"],"email":u["email"],"role":u["role"],"created_at":u["created_at"]}
@app.on_event("startup")
def startup():init()
@app.get("/api/health")
def health():return {"status":"ok","database":DB}
@app.post("/api/auth/register")
def register(x:Register):
    role=x.role.lower()
    if role not in ("admin","user"):raise HTTPException(400,"Invalid role")
    if role=="admin" and x.admin_key!=ADMIN_INVITE_KEY:raise HTTPException(403,"Valid admin invite key required")
    with conn() as c:
        try:c.execute("INSERT INTO users(name,email,password_hash,role,created_at) VALUES(?,?,?,?,?)",(x.name.strip(),x.email.lower(),hashpw(x.password),role,now()));u=c.execute("SELECT * FROM users WHERE email=?",(x.email.lower(),)).fetchone()
        except sqlite3.IntegrityError:raise HTTPException(409,"Email already registered")
        token=secrets.token_urlsafe(36);c.execute("INSERT INTO sessions VALUES(?,?,?)",(token,u["id"],(datetime.now(timezone.utc)+timedelta(days=7)).isoformat()))
    return {"access_token":token,"token_type":"bearer","user":public_user(dict(u))}
@app.post("/api/auth/login")
def login(x:Login):
    with conn() as c:
        u=c.execute("SELECT * FROM users WHERE email=?",(x.email.lower(),)).fetchone()
        if not u or not verify(x.password,u["password_hash"]):raise HTTPException(401,"Invalid email or password")
        if u["role"]!=x.role.lower():raise HTTPException(403,f"This account is not registered as {x.role}")
        token=secrets.token_urlsafe(36);c.execute("INSERT INTO sessions VALUES(?,?,?)",(token,u["id"],(datetime.now(timezone.utc)+timedelta(days=7)).isoformat()))
    return {"access_token":token,"token_type":"bearer","user":public_user(dict(u))}
def make_otp_hash(email, role, otp):
    message=f"{email.lower()}:{role}:{otp}"
    return hmac.new((OTP_SECRET or "").encode(),message.encode(),hashlib.sha256).hexdigest()

def send_otp_email(email, otp):
    if not SMTP_EMAIL or not SMTP_APP_PASSWORD or not OTP_SECRET:
        raise RuntimeError("SMTP_EMAIL, SMTP_APP_PASSWORD and OTP_SECRET must be configured in backend/.env")
    msg=EmailMessage()
    msg["Subject"]="FreshMart password reset code"
    msg["From"]=SMTP_EMAIL
    msg["To"]=email
    msg.set_content(f"Your FreshMart password reset OTP is {otp}. It expires in 5 minutes. If you did not request this, ignore this email.")
    with smtplib.SMTP("smtp.gmail.com",587,timeout=20) as server:
        server.starttls()
        server.login(SMTP_EMAIL,SMTP_APP_PASSWORD.replace(" ",""))
        server.send_message(msg)

@app.post("/api/auth/forgot-password")
def forgot_password(x:ForgotPasswordRequest):
    email=x.email.lower(); role=x.role.lower()
    if role not in ("user","admin"): raise HTTPException(400,"Invalid account type")
    if not SMTP_EMAIL or not SMTP_APP_PASSWORD or not OTP_SECRET:
        raise HTTPException(503,"Gmail SMTP is not configured. Set backend/.env first.")
    with conn() as c:
        user=c.execute("SELECT id FROM users WHERE email=? AND role=?",(email,role)).fetchone()
        if not user: return {"message":"If the account exists, an OTP will be sent."}
        recent=c.execute("SELECT created_at FROM password_otps WHERE email=? AND role=? ORDER BY id DESC LIMIT 1",(email,role)).fetchone()
        if recent:
            elapsed=datetime.now(timezone.utc)-datetime.fromisoformat(recent["created_at"])
            if elapsed < timedelta(seconds=60): raise HTTPException(429,"Please wait 60 seconds before requesting another OTP")
        otp=f"{secrets.randbelow(1000000):06d}"
        cur=c.execute("INSERT INTO password_otps(email,role,otp_hash,expires_at,created_at) VALUES(?,?,?,?,?)",(email,role,make_otp_hash(email,role,otp),(datetime.now(timezone.utc)+timedelta(minutes=5)).isoformat(),now()))
        otp_id=cur.lastrowid
    try:
        send_otp_email(email,otp)
    except Exception:
        with conn() as c: c.execute("DELETE FROM password_otps WHERE id=?",(otp_id,))
        raise HTTPException(502,"OTP email could not be sent. Check Gmail App Password and SMTP settings.")
    return {"message":"If the account exists, an OTP will be sent."}

@app.post("/api/auth/verify-otp")
def verify_reset_otp(x:VerifyOTPRequest):
    email=x.email.lower(); role=x.role.lower()
    if role not in ("user","admin"): raise HTTPException(400,"Invalid account type")
    with conn() as c:
        row=c.execute("SELECT * FROM password_otps WHERE email=? AND role=? ORDER BY id DESC LIMIT 1",(email,role)).fetchone()
        if not row: raise HTTPException(400,"OTP not found. Request a new OTP.")
        if row["attempts"]>=5: raise HTTPException(429,"Too many attempts. Request a new OTP.")
        if datetime.fromisoformat(row["expires_at"])<=datetime.now(timezone.utc): raise HTTPException(400,"OTP expired. Request a new OTP.")
        if not hmac.compare_digest(make_otp_hash(email,role,x.otp),row["otp_hash"]):
            c.execute("UPDATE password_otps SET attempts=attempts+1 WHERE id=?",(row["id"],))
            c.commit()
            raise HTTPException(400,"Incorrect OTP")
        reset_token=secrets.token_urlsafe(32)
        c.execute("UPDATE password_otps SET reset_token_hash=?,reset_expires_at=? WHERE id=?",(hashlib.sha256(reset_token.encode()).hexdigest(),(datetime.now(timezone.utc)+timedelta(minutes=10)).isoformat(),row["id"]))
    return {"message":"OTP verified","reset_token":reset_token}

@app.post("/api/auth/reset-password")
def reset_password(x:CompletePasswordReset):
    email=x.email.lower(); role=x.role.lower()
    token_hash=hashlib.sha256(x.reset_token.encode()).hexdigest()
    with conn() as c:
        row=c.execute("SELECT * FROM password_otps WHERE email=? AND role=? ORDER BY id DESC LIMIT 1",(email,role)).fetchone()
        if not row or not row["reset_token_hash"]: raise HTTPException(400,"Verify OTP first")
        if not hmac.compare_digest(token_hash,row["reset_token_hash"]): raise HTTPException(400,"Invalid reset token")
        if datetime.fromisoformat(row["reset_expires_at"])<=datetime.now(timezone.utc): raise HTTPException(400,"Reset session expired. Request a new OTP.")
        user=c.execute("SELECT id FROM users WHERE email=? AND role=?",(email,role)).fetchone()
        if not user: raise HTTPException(404,"Account not found")
        c.execute("UPDATE users SET password_hash=? WHERE id=?",(hashpw(x.new_password),user["id"]))
        c.execute("DELETE FROM sessions WHERE user_id=?",(user["id"],))
        c.execute("DELETE FROM password_otps WHERE email=? AND role=?",(email,role))
    return {"message":"Password reset successful. Please login again."}

@app.get("/api/auth/me")
def me(u=Depends(current_user)):return public_user(u)
@app.post("/api/auth/logout")
def logout(authorization:Optional[str]=Header(default=None)):
    if authorization and authorization.startswith("Bearer "):
        with conn() as c:c.execute("DELETE FROM sessions WHERE token=?",(authorization[7:],))
    return {"message":"Logged out"}
@app.get("/api/products")
def get_products():
    with conn() as c:return [dict(x) for x in c.execute("SELECT * FROM products ORDER BY id DESC")]
@app.post("/api/products")
def add_product(x:Product,u=Depends(admin)):
    with conn() as c:
        cur=c.execute("INSERT INTO products(name,category,price,unit,emoji,stock,description,image_url,created_at) VALUES(?,?,?,?,?,?,?,?,?)",(x.name,x.category,x.price,x.unit,x.emoji,x.stock,x.description,x.image_url,now()))
        return dict(c.execute("SELECT * FROM products WHERE id=?",(cur.lastrowid,)).fetchone())
@app.put("/api/products/{pid}")
def update_product(pid:int,x:Product,u=Depends(admin)):
    with conn() as c:
        cur=c.execute("UPDATE products SET name=?,category=?,price=?,unit=?,emoji=?,stock=?,description=?,image_url=? WHERE id=?",(x.name,x.category,x.price,x.unit,x.emoji,x.stock,x.description,x.image_url,pid))
        if not cur.rowcount:raise HTTPException(404,"Product not found")
        return dict(c.execute("SELECT * FROM products WHERE id=?",(pid,)).fetchone())
@app.delete("/api/products/{pid}")
def delete_product(pid:int,u=Depends(admin)):
    with conn() as c:
        cur=c.execute("DELETE FROM products WHERE id=?",(pid,))
        if not cur.rowcount:raise HTTPException(404,"Product not found")
    return {"message":"Product deleted"}
@app.post("/api/orders")
def create_order(x:OrderCreate,u=Depends(current_user)):
    if u["role"]!="user":raise HTTPException(403,"Only customers can place orders")
    if not x.items:raise HTTPException(400,"Cart is empty")
    with conn() as c:
        c.execute("BEGIN")
        total=0;details=[]
        for item in x.items:
            p=c.execute("SELECT * FROM products WHERE id=?",(item.product_id,)).fetchone()
            if not p:raise HTTPException(404,f"Product {item.product_id} not found")
            if p["stock"]<item.quantity:raise HTTPException(400,f"Insufficient stock for {p['name']}")
            total+=p["price"]*item.quantity;details.append((p,item.quantity))
        cur=c.execute("INSERT INTO orders(user_id,total,status,created_at) VALUES(?,?,?,?)",(u["id"],total,"Placed",now()));oid=cur.lastrowid
        for p,q in details:
            c.execute("UPDATE products SET stock=stock-? WHERE id=?",(q,p["id"]))
            c.execute("INSERT INTO order_items(order_id,product_id,product_name,price,quantity) VALUES(?,?,?,?,?)",(oid,p["id"],p["name"],p["price"],q))
    return {"order_id":oid,"total":total,"status":"Placed","message":"Order placed"}
@app.get("/api/orders")
def list_orders(u=Depends(current_user)):
    with conn() as c:
        if u["role"]=="admin":rows=c.execute("SELECT o.*,u.name customer_name,u.email FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.id DESC").fetchall()
        else:rows=c.execute("SELECT * FROM orders WHERE user_id=? ORDER BY id DESC",(u["id"],)).fetchall()
        result=[]
        for row in rows:
            d=dict(row);d["items"]=[dict(x) for x in c.execute("SELECT * FROM order_items WHERE order_id=?",(d["id"],))];result.append(d)
        return result

@app.get("/api/admin/customers")
def get_customers(u=Depends(admin)):
    with conn() as c:
        return [dict(x) for x in c.execute("SELECT id,name,email,role,created_at FROM users WHERE role='user' ORDER BY id DESC")]

@app.put("/api/orders/{order_id}/status")
def update_order_status(order_id:int, status:str, u=Depends(admin)):
    allowed={"Placed","Processing","Shipped","Out for delivery","Delivered","Cancelled"}
    if status not in allowed: raise HTTPException(400,"Invalid order status")
    with conn() as c:
        cur=c.execute("UPDATE orders SET status=? WHERE id=?",(status,order_id))
        if not cur.rowcount: raise HTTPException(404,"Order not found")
        return dict(c.execute("SELECT * FROM orders WHERE id=?",(order_id,)).fetchone())
