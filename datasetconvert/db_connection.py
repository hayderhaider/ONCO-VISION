import sqlite3

def get_connection():
    # Update this path to point to medical_system.db
    db_path = r'C:\Users\student2\BreastCancerDetection\backend\src\DB\medical_system.db' 
    try:
        conn = sqlite3.connect(db_path)
        return conn
    except Exception as e:
        print(f"❌ Database Connection Error: {e}")
        return None